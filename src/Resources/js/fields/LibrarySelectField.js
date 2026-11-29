// @flow
import React from 'react';
import {observer} from 'mobx-react';
import {observable, action} from 'mobx';
import {Loader, SingleSelect} from 'sulu-admin-bundle/components';
import {translate} from 'sulu-admin-bundle/utils';
import {getLibraries} from '../services/api';

// Form field `video_optimizer_library`: picks one of the token's VideoOptimizer libraries by name and stores its id
// (empty = all libraries / no restriction). A stored id that is not among the libraries stays selectable, so
// opening and saving never drops it.
@observer
class LibrarySelectField extends React.Component<*> {
    @observable libraries = [];
    @observable loading = true;
    _unmounted = false;

    componentDidMount() {
        getLibraries()
            .then(action((libraries) => {
                if (!this._unmounted) {
                    this.libraries = libraries;
                    this.loading = false;
                }
            }))
            .catch(action(() => {
                if (!this._unmounted) {
                    this.loading = false;
                }
            }));
    }

    componentWillUnmount() {
        this._unmounted = true;
    }

    handleChange = (value: string) => {
        this.props.onChange(value === '' ? undefined : value);
        if (this.props.onFinish) {
            this.props.onFinish();
        }
    };

    render() {
        const {value, disabled} = this.props;
        const current = typeof value === 'string' ? value : '';
        const options = [
            <SingleSelect.Option key="" value="">{translate('scale_videooptimizer.library_all')}</SingleSelect.Option>,
        ];
        let known = current === '';
        this.libraries.forEach((library) => {
            known = known || library.id === current;
            options.push(<SingleSelect.Option key={library.id} value={library.id}>{library.name}</SingleSelect.Option>);
        });
        if (!known) {
            options.push(<SingleSelect.Option key={current} value={current}>{current}</SingleSelect.Option>);
        }

        if (this.loading) {
            return <Loader size={20} />;
        }

        return (
            <SingleSelect value={current} onChange={this.handleChange} disabled={!!disabled}>
                {options}
            </SingleSelect>
        );
    }
}

export default LibrarySelectField;
