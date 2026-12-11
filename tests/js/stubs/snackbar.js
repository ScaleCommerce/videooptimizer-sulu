// Test double for sulu-admin-bundle/components/Snackbar: renders type and message.
import React from 'react';

export default function Snackbar({message, type}) {
    return React.createElement('div', {'data-type': type, className: 'snackbar'}, message);
}
