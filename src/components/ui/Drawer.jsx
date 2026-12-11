import Modal from './Modal'

export default function Drawer({ open, onClose, title, children, footer }) {
  return (
    <Modal open={open} onClose={onClose} title={title} footer={footer} variant="drawer">
      {children}
    </Modal>
  )
}
