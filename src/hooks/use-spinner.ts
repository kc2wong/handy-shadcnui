import { useContext } from 'react';

import { HuiSpinnerContext } from '@/contexts/spinner-context';

/** Returns show/hide handles for the global overlay spinner. */
const useSpinner = () => useContext(HuiSpinnerContext);

export { useSpinner };
