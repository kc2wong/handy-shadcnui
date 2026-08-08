import { useContext } from 'react';

import { HuiDialogContext } from '@/contexts/dialog-context';

/** Returns the dialog context handle. Call openDialog() to show a confirmation dialog. */
const useDialog = () => useContext(HuiDialogContext);

export { useDialog };
