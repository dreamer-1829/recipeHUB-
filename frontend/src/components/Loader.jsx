function Loader({ message = "Loading...", fullPage = false }) {
  return (
    <div
      className={`d-flex flex-column align-items-center justify-content-center gap-2 ${
        fullPage ? "min-vh-100" : "py-5"
      }`}
    >
      <div className="spinner-border text-primary" role="status" />
      <div className="text-muted">{message}</div>
    </div>
  );
}

export default Loader;
