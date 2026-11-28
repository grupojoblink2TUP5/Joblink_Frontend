const FieldError = ({ message }) =>
  message ? <div className="invalid-feedback d-block">{message}</div> : null;

export default FieldError;
