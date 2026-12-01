import "./loader.css";

export const Loader = ({ message = "Cargando..." }: { message?: string }) => {
  return (
    <div className="loader" role="status">
      <span className="loader__spinner" aria-hidden="true" />
      <p className="loader__message">{message}</p>
    </div>
  );
};
