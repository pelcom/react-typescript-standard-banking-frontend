export default function ConfirmDialog(props: {
  open: boolean;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!props.open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={props.onCancel} />
      <div className="relative w-full max-w-md card p-6">
        <h3 className="text-base font-semibold">{props.title}</h3>
        <p className="text-sm text-slate-600 mt-2">{props.description}</p>
        <div className="mt-6 flex gap-2 justify-end">
          <button className="btn" onClick={props.onCancel}>
            {props.cancelText ?? "Cancel"}
          </button>
          <button className="btn btn-primary" onClick={props.onConfirm}>
            {props.confirmText ?? "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
}
