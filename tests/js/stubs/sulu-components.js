// Test doubles for the Sulu admin components the library view renders.
import React from 'react';

const h = React.createElement;

export function Button({children, onClick}) {
    return h('button', {type: 'button', onClick}, children);
}

export function Checkbox({children, checked, onChange}) {
    return h('label', null, h('input', {type: 'checkbox', checked: !!checked, onChange: () => onChange(!checked)}), children);
}

export function Dialog({open, title, children, confirmText, cancelText, onConfirm, onCancel}) {
    return open ? h(
        'div',
        {role: 'dialog', 'aria-label': title},
        children,
        h('button', {type: 'button', 'data-dialog': 'cancel', onClick: onCancel}, cancelText),
        h('button', {type: 'button', 'data-dialog': 'confirm', onClick: onConfirm}, confirmText)
    ) : null;
}

export function Input({id, value, onChange}) {
    return h('input', {id, value: value || '', onChange: (event) => onChange(event.target.value)});
}

export function Loader() {
    return h('div', {className: 'loader'});
}

export function SingleSelect() {
    return null;
}
SingleSelect.Option = () => null;

export default function Hint({title}) {
    return h('div', null, title);
}

export function FolderList() {
    return null;
}
FolderList.Folder = () => null;

// The toolbar config is read by the tests from the view instance.
export function withToolbar(Component, toolbar) {
    Component.toolbar = toolbar;

    return Component;
}
