export default function Chip({ label, color }) {
  return (
    <span style={{
      background: color + "22",
      color,
      padding: "2px 9px",
      borderRadius: 20,
      fontSize: 11,
      fontWeight: 600,
      whiteSpace: "nowrap"
    }}>
      {label}
    </span>
  );
}