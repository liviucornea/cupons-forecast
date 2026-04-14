import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export type SpinnerActionType = 'START' | 'STOP';

export interface SpinnerAction {
  type: SpinnerActionType;
  reason: string;
}

@Injectable({
  providedIn: 'root',
})
export class SpinnerService {
  private actions: SpinnerAction[] = [];
  private actionsSubject = new BehaviorSubject<SpinnerAction[]>([]);

  readonly actions$: Observable<SpinnerAction[]> = this.actionsSubject.asObservable();
  readonly isSpinning$: Observable<boolean> = this.actions$.pipe(
    map((actions) => actions.length > 0),
  );

  dispatch(action: SpinnerAction): void {
    if (action.type === 'START') {
      if (!this.actions.some((item) => item.reason === action.reason)) {
        this.actions.push(action);
      }
    } else {
      this.actions = this.actions.filter((item) => item.reason !== action.reason);
    }

    this.actionsSubject.next([...this.actions]);
  }
}
