param(
  [Parameter(Mandatory = $true)][string]$InputPath,
  [Parameter(Mandatory = $true)][string]$OutputPath,
  [switch]$StickerBorder
)

Add-Type -AssemblyName System.Drawing

$csharp = @"
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class CutoutProcessor {
  public static void Process(string inputPath, string outputPath, bool addBorder) {
    using (Bitmap src = new Bitmap(inputPath))
    using (Bitmap bmp = new Bitmap(src.Width, src.Height, PixelFormat.Format32bppArgb)) {
      using (Graphics g = Graphics.FromImage(bmp)) {
        g.DrawImage(src, 0, 0, src.Width, src.Height);
      }

      int w = bmp.Width;
      int h = bmp.Height;
      Rectangle rect = new Rectangle(0, 0, w, h);
      BitmapData data = bmp.LockBits(rect, ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
      int bytes = Math.Abs(data.Stride) * h;
      byte[] buf = new byte[bytes];
      Marshal.Copy(data.Scan0, buf, 0, bytes);

      // Sample corner pixel to learn exact backdrop green
      int cornerIdx = 0;
      int bgB = buf[cornerIdx];
      int bgG = buf[cornerIdx + 1];
      int bgR = buf[cornerIdx + 2];

      bool[] isBg = new bool[w * h];
      bool[] visited = new bool[w * h];
      Queue<int> q = new Queue<int>();

      Action<int, int> tryEnqueue = (x, y) => {
        if (x < 0 || x >= w || y < 0 || y >= h) return;
        int p = y * w + x;
        if (visited[p]) return;
        int i = p * 4;
        int b = buf[i];
        int gVal = buf[i + 1];
        int r = buf[i + 2];
        double dist = Math.Sqrt((r - bgR) * (r - bgR) + (gVal - bgG) * (gVal - bgG) + (b - bgB) * (b - bgB));
        bool greenDominant = (gVal > r + 22) && (gVal > b + 18);
        if (dist < 110 || greenDominant) {
          visited[p] = true;
          isBg[p] = true;
          q.Enqueue(p);
        }
      };

      for (int x = 0; x < w; x++) {
        tryEnqueue(x, 0);
        tryEnqueue(x, h - 1);
      }
      for (int y = 0; y < h; y++) {
        tryEnqueue(0, y);
        tryEnqueue(w - 1, y);
      }

      while (q.Count > 0) {
        int p = q.Dequeue();
        int x = p % w;
        int y = p / w;
        tryEnqueue(x + 1, y);
        tryEnqueue(x - 1, y);
        tryEnqueue(x, y + 1);
        tryEnqueue(x, y - 1);
      }

      // Compute edge softness & despill green tint near cutout border
      for (int y = 0; y < h; y++) {
        for (int x = 0; x < w; x++) {
          int p = y * w + x;
          int i = p * 4;
          if (isBg[p]) {
            buf[i + 3] = 0;
            continue;
          }

          int bgNeighbors = 0;
          for (int dy = -2; dy <= 2; dy++) {
            for (int dx = -2; dx <= 2; dx++) {
              int nx = x + dx;
              int ny = y + dy;
              if (nx >= 0 && nx < w && ny >= 0 && ny < h && isBg[ny * w + nx]) {
                bgNeighbors++;
              }
            }
          }

          if (bgNeighbors > 0) {
            byte b = buf[i];
            byte gVal = buf[i + 1];
            byte r = buf[i + 2];
            // Despill green reflection on foreground fringe
            int maxRB = Math.Max((int)r, (int)b);
            if (gVal > maxRB) {
              buf[i + 1] = (byte)maxRB;
            }
            // Soft alpha feathering
            double alphaScale = Math.Max(0.25, 1.0 - (bgNeighbors / 24.0) * 0.75);
            buf[i + 3] = (byte)(255 * alphaScale);
          }
        }
      }

      // Optional clean white die-cut sticker outline (4px)
      if (addBorder) {
        byte[] outBuf = (byte[])buf.Clone();
        int radius = 5;
        for (int y = 0; y < h; y++) {
          for (int x = 0; x < w; x++) {
            int p = y * w + x;
            int i = p * 4;
            if (buf[i + 3] > 30) continue;

            bool nearFg = false;
            for (int dy = -radius; dy <= radius && !nearFg; dy++) {
              for (int dx = -radius; dx <= radius; dx++) {
                if (dx * dx + dy * dy > radius * radius) continue;
                int nx = x + dx;
                int ny = y + dy;
                if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
                  if (buf[(ny * w + nx) * 4 + 3] > 180) {
                    nearFg = true;
                    break;
                  }
                }
              }
            }

            if (nearFg) {
              outBuf[i] = 255;
              outBuf[i + 1] = 255;
              outBuf[i + 2] = 255;
              outBuf[i + 3] = 255;
            }
          }
        }
        buf = outBuf;
      }

      // Auto-crop bottom transparent margin so sticker sits flush on section seam
      int bottomFg = h - 1;
      for (int y = h - 1; y >= 0; y--) {
        bool rowHasPixel = false;
        for (int x = 0; x < w; x++) {
          if (buf[(y * w + x) * 4 + 3] > 20) {
            rowHasPixel = true;
            break;
          }
        }
        if (rowHasPixel) {
          bottomFg = y;
          break;
        }
      }

      Marshal.Copy(buf, 0, data.Scan0, bytes);
      bmp.UnlockBits(data);

      int cropH = Math.Min(h, bottomFg + 1);
      using (Bitmap cropped = bmp.Clone(new Rectangle(0, 0, w, cropH), PixelFormat.Format32bppArgb)) {
        cropped.Save(outputPath, ImageFormat.Png);
      }
    }
  }
}
"@

Add-Type -TypeDefinition $csharp -ReferencedAssemblies System.Drawing
[CutoutProcessor]::Process($InputPath, $OutputPath, [bool]$StickerBorder)
Write-Output "Saved cutout PNG: $OutputPath"
