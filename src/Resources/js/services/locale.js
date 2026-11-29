// @flow
import {userStore} from 'sulu-admin-bundle/stores';

// The Sulu user's interface language (e.g. "de") for number and date formatting; undefined = the browser's.
export function userLocale(): ?string {
    const user = userStore.user;

    return user && typeof user.locale === 'string' && user.locale ? user.locale : undefined;
}
