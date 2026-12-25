export default function LiveStreamEmbed({ youtubeId, title }: { youtubeId: string; title: string }) {
  return (
    <div className="aspect-video w-full overflow-hidden rounded bg-night">
      <iframe className="h-full w-full" src={`https://www.youtube-nocookie.com/embed/${youtubeId}`} title={title} allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
    </div>
  );
}
