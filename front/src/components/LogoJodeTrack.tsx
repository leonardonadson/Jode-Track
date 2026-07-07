const LOGO_ASPECT = 48 / 46;

interface LogoJodeTrackProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
  wordmarkClassName?: string;
}

const LogoJodeTrack = ({
  size = 32,
  showWordmark = true,
  className = "",
  wordmarkClassName = "",
}: LogoJodeTrackProps) => {
  const height = size;
  const width = Math.round(size * LOGO_ASPECT);

  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <img
        src="/favicon.svg"
        width={width}
        height={height}
        style={{ width, height }}
        alt={showWordmark ? "" : "JodeTrack"}
        aria-hidden={showWordmark ? true : undefined}
        className="shrink-0"
      />
      {showWordmark ? (
        <span className={`font-bold tracking-tight ${wordmarkClassName}`}>
          JodeTrack
        </span>
      ) : null}
    </span>
  );
};

export default LogoJodeTrack;
