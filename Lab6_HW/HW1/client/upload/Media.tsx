export function Media({ source, contentType, description }: { source: string; contentType: string; description: string }) {
  return contentType === 'video/mp4'
    ? <video controls preload="metadata" src={source} aria-label={description} />
    : <img src={source} alt={description} width={960} height={600} />
}
