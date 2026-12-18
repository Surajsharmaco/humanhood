Add-Type -AssemblyName System.Drawing

$csharp = @"
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;

public static class StickerCutter {
  public static void CutByPolygon(string srcPath, string outPath, PointF[] pts, bool addWhiteBorder, int flatBottomY) {
    using (Bitmap src = new Bitmap(srcPath)) {
      int w = src.Width;
      int h = src.Height;

      using (Bitmap canvas = new Bitmap(w, h, PixelFormat.Format32bppArgb))
      using (Graphics g = Graphics.FromImage(canvas)) {
        g.SmoothingMode = SmoothingMode.AntiAlias;
        g.InterpolationMode = InterpolationMode.HighQualityBicubic;
        g.Clear(Color.Transparent);

        using (GraphicsPath path = new GraphicsPath()) {
          path.AddClosedCurve(pts, 0.35f);

          if (addWhiteBorder) {
            using (Pen borderPen = new Pen(Color.White, 12f)) {
              borderPen.LineJoin = LineJoin.Round;
              g.DrawPath(borderPen, path);
            }
          }

          g.SetClip(path);
          g.DrawImage(src, 0, 0, w, h);
          g.ResetClip();
        }

        // Compute tight bounding box
        int minX = w, minY = h, maxX = 0, maxY = 0;
        for (int y = 0; y < h; y++) {
          if (flatBottomY > 0 && y > flatBottomY) {
            for (int x = 0; x < w; x++) canvas.SetPixel(x, y, Color.Transparent);
            continue;
          }
          for (int x = 0; x < w; x++) {
            if (canvas.GetPixel(x, y).A > 15) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }

        if (maxX <= minX || maxY <= minY) return;
        Rectangle cropRect = new Rectangle(minX, minY, maxX - minX + 1, maxY - minY + 1);
        using (Bitmap cropped = canvas.Clone(cropRect, PixelFormat.Format32bppArgb)) {
          cropped.Save(outPath, ImageFormat.Png);
        }
      }
    }
  }

  public static void TrimTransparent(string path) {
    using (Bitmap src = new Bitmap(path)) {
      int w = src.Width, h = src.Height;
      int minX = w, minY = h, maxX = 0, maxY = 0;
      for (int y = 0; y < h; y++) {
        for (int x = 0; x < w; x++) {
          if (src.GetPixel(x, y).A > 15) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      Rectangle cropRect = new Rectangle(minX, minY, maxX - minX + 1, maxY - minY + 1);
      using (Bitmap cropped = src.Clone(cropRect, PixelFormat.Format32bppArgb)) {
        string tmp = path + ".tmp.png";
        cropped.Save(tmp, ImageFormat.Png);
      }
    }
    System.IO.File.Delete(path);
    System.IO.File.Move(path + ".tmp.png", path);
  }
}
"@

Add-Type -TypeDefinition $csharp -ReferencedAssemblies System.Drawing

$imgDir = "C:\Users\vicke\Downloads\Master-Build\humanhood\public\images"

# 1. Tight full sitting Indian street dog cutout from hero-street-dog.jpg (1344x756)
$dogPts = @(
  [System.Drawing.PointF]::new(244, 570),
  [System.Drawing.PointF]::new(305, 558),
  [System.Drawing.PointF]::new(395, 555),
  [System.Drawing.PointF]::new(415, 480),
  [System.Drawing.PointF]::new(465, 395),
  [System.Drawing.PointF]::new(520, 325),
  [System.Drawing.PointF]::new(576, 255),
  [System.Drawing.PointF]::new(602, 200),
  [System.Drawing.PointF]::new(580, 148),
  [System.Drawing.PointF]::new(582, 102),
  [System.Drawing.PointF]::new(618, 120),
  [System.Drawing.PointF]::new(658, 152),
  [System.Drawing.PointF]::new(718, 148),
  [System.Drawing.PointF]::new(774, 102),
  [System.Drawing.PointF]::new(786, 104),
  [System.Drawing.PointF]::new(762, 175),
  [System.Drawing.PointF]::new(742, 208),
  [System.Drawing.PointF]::new(756, 238),
  [System.Drawing.PointF]::new(762, 256),
  [System.Drawing.PointF]::new(746, 278),
  [System.Drawing.PointF]::new(704, 282),
  [System.Drawing.PointF]::new(676, 345),
  [System.Drawing.PointF]::new(678, 465),
  [System.Drawing.PointF]::new(684, 570),
  [System.Drawing.PointF]::new(712, 616),
  [System.Drawing.PointF]::new(710, 636),
  [System.Drawing.PointF]::new(664, 632),
  [System.Drawing.PointF]::new(668, 520),
  [System.Drawing.PointF]::new(658, 480),
  [System.Drawing.PointF]::new(648, 530),
  [System.Drawing.PointF]::new(632, 655),
  [System.Drawing.PointF]::new(626, 672),
  [System.Drawing.PointF]::new(586, 665),
  [System.Drawing.PointF]::new(576, 608),
  [System.Drawing.PointF]::new(515, 610),
  [System.Drawing.PointF]::new(492, 632),
  [System.Drawing.PointF]::new(444, 622),
  [System.Drawing.PointF]::new(400, 588),
  [System.Drawing.PointF]::new(310, 585)
)
[StickerCutter]::CutByPolygon("$imgDir\hero-street-dog.jpg", "$imgDir\sticker-street-dog.png", $dogPts, $true, 0)

# 2. Peeking Indian indie puppy bust + paws cutout from rescued-puppy.jpg (1248x832) resting at y=506
$puppyPts = @(
  [System.Drawing.PointF]::new(578, 504),
  [System.Drawing.PointF]::new(568, 420),
  [System.Drawing.PointF]::new(556, 330),
  [System.Drawing.PointF]::new(540, 272),
  [System.Drawing.PointF]::new(506, 240),
  [System.Drawing.PointF]::new(494, 192),
  [System.Drawing.PointF]::new(535, 146),
  [System.Drawing.PointF]::new(612, 122),
  [System.Drawing.PointF]::new(674, 122),
  [System.Drawing.PointF]::new(738, 140),
  [System.Drawing.PointF]::new(792, 178),
  [System.Drawing.PointF]::new(776, 248),
  [System.Drawing.PointF]::new(750, 295),
  [System.Drawing.PointF]::new(748, 415),
  [System.Drawing.PointF]::new(758, 492),
  [System.Drawing.PointF]::new(748, 506),
  [System.Drawing.PointF]::new(694, 506),
  [System.Drawing.PointF]::new(676, 466),
  [System.Drawing.PointF]::new(664, 466),
  [System.Drawing.PointF]::new(650, 504),
  [System.Drawing.PointF]::new(596, 504)
)
[StickerCutter]::CutByPolygon("$imgDir\rescued-puppy.jpg", "$imgDir\sticker-puppy.png", $puppyPts, $true, 506)

# 3. Trim sticker-cow.png cleanly
[StickerCutter]::TrimTransparent("$imgDir\sticker-cow.png")

Write-Output "All 3 sticker PNGs ready"
