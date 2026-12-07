'use client'

import React, { useEffect, useImperativeHandle, useRef, forwardRef } from 'react'
import QRCode from 'qrcode'

type QRWithLogoProps = {
  value: string
  logoSrc: string | null
  size?: number
  className?: string
  onErrorChange?: (hasError: boolean) => void
}

export type QRWithLogoRef = {
  downloadAsPng: (filename?: string) => void
}

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = src
  })

const drawLogo = (canvas: HTMLCanvasElement, logo: HTMLImageElement) => {
  const context = canvas.getContext('2d')
  if (!context) return

  const boxSize = canvas.width * 0.24
  const innerSize = boxSize * 0.84
  const scale = Math.min(innerSize / logo.width, innerSize / logo.height)
  const width = logo.width * scale
  const height = logo.height * scale
  const center = canvas.width / 2

  context.fillStyle = '#ffffff'
  context.beginPath()
  context.roundRect(center - boxSize / 2, center - boxSize / 2, boxSize, boxSize, boxSize * 0.15)
  context.fill()
  context.drawImage(logo, center - width / 2, center - height / 2, width, height)
}

const renderQr = async (value: string, logoSrc: string | null, size: number) => {
  const canvas = document.createElement('canvas')
  // Tek parça UTF-8: karışık modlu kodlamayı bazı okuyucular çözemiyor
  const data = new Uint8ClampedArray(new TextEncoder().encode(value))
  await QRCode.toCanvas(canvas, [{ data, mode: 'byte' }], {
    width: size,
    margin: 2,
    color: { dark: '#0f172a', light: '#ffffff' },
    // Logo kodun bir kısmını örttüğü için daha yüksek hata düzeltme gerekir
    errorCorrectionLevel: logoSrc ? 'Q' : 'M'
  })
  if (!logoSrc) return canvas

  try {
    drawLogo(canvas, await loadImage(logoSrc))
  } catch {
    // Logo yüklenemezse QR logosuz gösterilir
  }
  return canvas
}

const QRWithLogo = forwardRef<QRWithLogoRef, QRWithLogoProps>(
  ({ value, logoSrc, size = 1024, className = '', onErrorChange }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null)

    useEffect(() => {
      // Hızlı yazarken eski bir çizim yenisinin üzerine yazmasın
      let isStale = false

      const draw = async () => {
        try {
          const source = await renderQr(value, logoSrc, size)
          const canvas = canvasRef.current
          if (isStale || !canvas) return

          canvas.width = source.width
          canvas.height = source.height
          canvas.getContext('2d')?.drawImage(source, 0, 0)
          onErrorChange?.(false)
        } catch {
          if (!isStale) onErrorChange?.(true)
        }
      }

      draw()

      return () => {
        isStale = true
      }
    }, [value, logoSrc, size, onErrorChange])

    useImperativeHandle(
      ref,
      () => ({
        downloadAsPng: (filename = 'qrcard-qr.png') => {
          const canvas = canvasRef.current
          if (!canvas) return

          const anchor = document.createElement('a')
          anchor.href = canvas.toDataURL('image/png')
          anchor.download = filename
          anchor.click()
        }
      }),
      []
    )

    return <canvas ref={canvasRef} className={className} role="img" aria-label="vCard QR kodu" />
  }
)

QRWithLogo.displayName = 'QRWithLogo'

export default QRWithLogo
