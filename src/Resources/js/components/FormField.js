// @flow
import React from 'react';
import type {Node} from 'react';

type Props = {
    // Id of the control (an `Input` takes it as `id`); the label and the help text derive their ids from it.
    id: string,
    label: string,
    help?: ?string,
    error?: ?string,
    // The control is not a native input (e.g. Sulu's `SingleSelect` button): the label names a group around it.
    group?: boolean,
    children: Node,
};

// A labelled form row for Sulu's input components: the label is associated with the control, the help text and the
// inline problem are linked with `aria-describedby` on the group (native inputs get it from the caller).
export default function FormField({id, label, help, error, group, children}: Props) {
    const describedBy = [help ? id + '-help' : null, error ? id + '-error' : null].filter(Boolean).join(' ') || undefined;

    return (
        <div className="vo-formfield">
            {group
                ? <span className="vo-label" id={id + '-label'}>{label}</span>
                : <label className="vo-label" htmlFor={id}>{label}</label>}
            {group
                ? <div role="group" aria-labelledby={id + '-label'} aria-describedby={describedBy}>{children}</div>
                : children}
            {help && <div className="vo-hint vo-hint--field" id={id + '-help'}>{help}</div>}
            {error && <div className="vo-field-error" id={id + '-error'}>{error}</div>}
        </div>
    );
}
