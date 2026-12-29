import { CanMatchFn } from '@angular/router';
import { parseId } from './parse-id';

export const numericIdMatch: CanMatchFn = (_route, [id]) => parseId(id?.path) !== undefined;
