export function RedSealStamp({ size = 44 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 60 60"
      aria-label="작가 신순애 낙관"
      className="shrink-0 select-none"
    >
      <rect width="60" height="60" fill="#B22222" />
      <rect
        x="4.5"
        y="4.5"
        width="51"
        height="51"
        fill="none"
        stroke="#FAF9F6"
        strokeWidth="1.6"
      />
      <text
        x="30"
        y="26"
        textAnchor="middle"
        fill="#FAF9F6"
        fontFamily="'Noto Serif KR', serif"
        fontSize="16"
        fontWeight="600"
      >
        신순
      </text>
      <text
        x="30"
        y="47"
        textAnchor="middle"
        fill="#FAF9F6"
        fontFamily="'Noto Serif KR', serif"
        fontSize="16"
        fontWeight="600"
      >
        애인
      </text>
    </svg>
  );
}
