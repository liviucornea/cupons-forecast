import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RunScriptPage } from './run-script-page';

describe('RunScriptPage', () => {
  let component: RunScriptPage;
  let fixture: ComponentFixture<RunScriptPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RunScriptPage],
    }).compileComponents();

    fixture = TestBed.createComponent(RunScriptPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
