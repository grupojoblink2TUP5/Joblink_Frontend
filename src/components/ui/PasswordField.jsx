import { useState } from 'react';
import { Button, Form, InputGroup } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';

const PasswordField = ({ isInvalid = false, ...props }) => {
  const [visible, setVisible] = useState(false);
  const label = visible ? 'Ocultar contraseña' : 'Mostrar contraseña';

  return (
    <InputGroup hasValidation>
      <Form.Control
        {...props}
        type={visible ? 'text' : 'password'}
        isInvalid={isInvalid}
      />
      <Button
        variant="outline-secondary"
        type="button"
        onClick={() => setVisible((value) => !value)}
        aria-label={label}
        title={label}
      >
        <FontAwesomeIcon icon={visible ? faEyeSlash : faEye} />
      </Button>
    </InputGroup>
  );
};

export default PasswordField;
