Add-Type -AssemblyName System.Drawing

function Draw-NaveedIcon {
    param (
        [int]$size,
        [string]$outputPath,
        [bool]$isMaskable = $false
    )

    $bitmap = New-Object System.Drawing.Bitmap $size, $size
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $graphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit

    # 1. Fill Solid Deep Slate Background (#0F172A)
    $bgBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 15, 23, 42))
    $graphics.FillRectangle($bgBrush, 0, 0, $size, $size)

    # Scale factor
    $scale = $size / 512.0
    $margin = if ($isMaskable) { 50.0 * $scale } else { 0.0 }
    $effScale = if ($isMaskable) { ($size - ($margin * 2.0)) / 512.0 } else { $scale }
    $offsetX = $margin
    $offsetY = $margin

    # Colors
    $plateBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 30, 41, 59)) # #1E293B
    $platePen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(255, 51, 65, 85)), (3.0 * $effScale) # #334155
    $screenBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 2, 6, 23)) # #020617
    $screenPen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(255, 5, 150, 105)), (3.0 * $effScale) # #059669
    $emeraldBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 16, 185, 129)) # #10B981
    $emeraldPen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(255, 52, 211, 153)), (18.0 * $effScale)
    $emeraldPen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $emeraldPen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
    $emeraldPen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round

    $keyBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 51, 65, 85)) # #334155
    $amberBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 245, 158, 11)) # #F59E0B

    # Helper function for rounded rect
    function Fill-RoundRect ($g, $brush, $x, $y, $w, $h, $r) {
        $path = New-Object System.Drawing.Drawing2D.GraphicsPath
        $d = $r * 2.0
        $path.AddArc($x, $y, $d, $d, 180, 90)
        $path.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
        $path.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
        $path.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
        $path.CloseFigure()
        $g.FillPath($brush, $path)
        return $path
    }

    function Draw-RoundRect ($g, $pen, $x, $y, $w, $h, $r) {
        $path = New-Object System.Drawing.Drawing2D.GraphicsPath
        $d = $r * 2.0
        $path.AddArc($x, $y, $d, $d, 180, 90)
        $path.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
        $path.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
        $path.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
        $path.CloseFigure()
        $g.DrawPath($pen, $path)
    }

    # Draw Terminal Base Body
    $baseX = $offsetX + (76.0 * $effScale)
    $baseY = $offsetY + (86.0 * $effScale)
    $baseW = 360.0 * $effScale
    $baseH = 340.0 * $effScale
    $baseR = 44.0 * $effScale
    Fill-RoundRect $graphics $plateBrush $baseX $baseY $baseW $baseH $baseR
    Draw-RoundRect $graphics $platePen $baseX $baseY $baseW $baseH $baseR

    # Draw POS Screen Display
    $scrX = $offsetX + (108.0 * $effScale)
    $scrY = $offsetY + (118.0 * $effScale)
    $scrW = 296.0 * $effScale
    $scrH = 154.0 * $effScale
    $scrR = 24.0 * $effScale
    Fill-RoundRect $graphics $screenBrush $scrX $scrY $scrW $scrH $scrR
    Draw-RoundRect $graphics $screenPen $scrX $scrY $scrW $scrH $scrR

    # Draw 'N' Monogram
    $p1 = New-Object System.Drawing.PointF ($offsetX + (152.0 * $effScale)), ($offsetY + (240.0 * $effScale))
    $p2 = New-Object System.Drawing.PointF ($offsetX + (152.0 * $effScale)), ($offsetY + (150.0 * $effScale))
    $p3 = New-Object System.Drawing.PointF ($offsetX + (224.0 * $effScale)), ($offsetY + (240.0 * $effScale))
    $p4 = New-Object System.Drawing.PointF ($offsetX + (224.0 * $effScale)), ($offsetY + (150.0 * $effScale))
    $graphics.DrawLines($emeraldPen, [System.Drawing.PointF[]]@($p1, $p2, $p3, $p4))

    # Draw Receipt Lines
    $recPen1 = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(255, 52, 211, 153)), (10.0 * $effScale)
    $recPen1.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $recPen1.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
    $recPen2 = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(200, 110, 231, 183)), (8.0 * $effScale)
    $recPen2.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $recPen2.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
    $recPen3 = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(160, 167, 243, 208)), (6.0 * $effScale)
    $recPen3.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $recPen3.EndCap = [System.Drawing.Drawing2D.LineCap]::Round

    $graphics.DrawLine($recPen1, ($offsetX + (252.0 * $effScale)), ($offsetY + (164.0 * $effScale)), ($offsetX + (368.0 * $effScale)), ($offsetY + (164.0 * $effScale)))
    $graphics.DrawLine($recPen2, ($offsetX + (252.0 * $effScale)), ($offsetY + (194.0 * $effScale)), ($offsetX + (340.0 * $effScale)), ($offsetY + (194.0 * $effScale)))
    $graphics.DrawLine($recPen3, ($offsetX + (252.0 * $effScale)), ($offsetY + (224.0 * $effScale)), ($offsetX + (310.0 * $effScale)), ($offsetY + (224.0 * $effScale)))

    # Draw Keypad Buttons
    $keyRadius = 18.0 * $effScale
    $col1X = $offsetX + (160.0 * $effScale) - $keyRadius
    $col2X = $offsetX + (216.0 * $effScale) - $keyRadius
    $col3X = $offsetX + (272.0 * $effScale) - $keyRadius
    $row1Y = $offsetY + (320.0 * $effScale) - $keyRadius
    $row2Y = $offsetY + (374.0 * $effScale) - $keyRadius
    $keyDiam = $keyRadius * 2.0

    $graphics.FillEllipse($keyBrush, $col1X, $row1Y, $keyDiam, $keyDiam)
    $graphics.FillEllipse($keyBrush, $col2X, $row1Y, $keyDiam, $keyDiam)
    $graphics.FillEllipse($keyBrush, $col3X, $row1Y, $keyDiam, $keyDiam)
    $graphics.FillEllipse($keyBrush, $col1X, $row2Y, $keyDiam, $keyDiam)
    $graphics.FillEllipse($keyBrush, $col2X, $row2Y, $keyDiam, $keyDiam)
    $graphics.FillEllipse($keyBrush, $col3X, $row2Y, $keyDiam, $keyDiam)

    # Big Accept Button
    $accX = $offsetX + (320.0 * $effScale)
    $accY = $offsetY + (302.0 * $effScale)
    $accW = 84.0 * $effScale
    $accH = 90.0 * $effScale
    $accR = 20.0 * $effScale
    Fill-RoundRect $graphics $emeraldBrush $accX $accY $accW $accH $accR

    # Checkmark inside button
    $chkPen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(255, 15, 23, 42)), (7.0 * $effScale)
    $chkPen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $chkPen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
    $cp1 = New-Object System.Drawing.PointF ($accX + (24.0 * $effScale)), ($accY + (46.0 * $effScale))
    $cp2 = New-Object System.Drawing.PointF ($accX + (38.0 * $effScale)), ($accY + (60.0 * $effScale))
    $cp3 = New-Object System.Drawing.PointF ($accX + (62.0 * $effScale)), ($accY + (32.0 * $effScale))
    $graphics.DrawLines($chkPen, [System.Drawing.PointF[]]@($cp1, $cp2, $cp3))

    # Fast Lightning Sync Bolt
    $boltPath = New-Object System.Drawing.Drawing2D.GraphicsPath
    $bp1 = New-Object System.Drawing.PointF ($offsetX + (424.0 * $effScale)), ($offsetY + (74.0 * $effScale))
    $bp2 = New-Object System.Drawing.PointF ($offsetX + (396.0 * $effScale)), ($offsetY + (114.0 * $effScale))
    $bp3 = New-Object System.Drawing.PointF ($offsetX + (418.0 * $effScale)), ($offsetY + (114.0 * $effScale))
    $bp4 = New-Object System.Drawing.PointF ($offsetX + (404.0 * $effScale)), ($offsetY + (146.0 * $effScale))
    $bp5 = New-Object System.Drawing.PointF ($offsetX + (444.0 * $effScale)), ($offsetY + (102.0 * $effScale))
    $bp6 = New-Object System.Drawing.PointF ($offsetX + (420.0 * $effScale)), ($offsetY + (102.0 * $effScale))
    $boltPath.AddPolygon([System.Drawing.PointF[]]@($bp1, $bp2, $bp3, $bp4, $bp5, $bp6))
    $graphics.FillPath($amberBrush, $boltPath)

    # Clean up and save
    $graphics.Dispose()
    $bitmap.Save($outputPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $bitmap.Dispose()
    Write-Host "Generated: $outputPath ($size x $size, maskable=$isMaskable)"
}

# Generate All Required PWA Icons
Draw-NaveedIcon -size 512 -outputPath "client/public/pwa-512x512.png" -isMaskable $false
Draw-NaveedIcon -size 512 -outputPath "client/public/maskable-icon-512x512.png" -isMaskable $true
Draw-NaveedIcon -size 192 -outputPath "client/public/pwa-192x192.png" -isMaskable $false
Draw-NaveedIcon -size 180 -outputPath "client/public/apple-touch-icon.png" -isMaskable $false
Draw-NaveedIcon -size 180 -outputPath "client/public/apple-touch-icon-180x180.png" -isMaskable $false
Draw-NaveedIcon -size 32  -outputPath "client/public/favicon-32x32.png" -isMaskable $false
Draw-NaveedIcon -size 16  -outputPath "client/public/favicon-16x16.png" -isMaskable $false
