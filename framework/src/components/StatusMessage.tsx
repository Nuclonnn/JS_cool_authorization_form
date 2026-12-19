interface StatusMessageProps {
  id: string;
  text: string;
}

export function StatusMessage({ id, text }: StatusMessageProps) {
  return (
    <p id={id} className="status-message" role="status" aria-live="polite">
      {text}
    </p>
  );
}
