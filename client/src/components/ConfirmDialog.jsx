import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';

/**
 * Cere confirmarea utilizatorului înainte de o acțiune ireversibilă.
 * Dialog-ul MUI ține focusul de la tastatură în interior și se închide cu Escape.
 *
 * Props: open, title, description, confirmLabel, onConfirm(), onClose()
 */
export default function ConfirmDialog({ open, title, description, confirmLabel, onConfirm, onClose }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-description"
    >
      <DialogTitle id="confirm-dialog-title">{title}</DialogTitle>
      <DialogContent>
        <DialogContentText id="confirm-dialog-description">{description}</DialogContentText>
      </DialogContent>
      <DialogActions>
        {/* autoFocus pe Cancel: Enter apăsat din greșeală nu șterge nimic */}
        <Button onClick={onClose} autoFocus>
          Cancel
        </Button>
        <Button onClick={onConfirm} color="error" variant="contained">
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
