import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { NewssettingComponent } from './newssetting.component';

describe('NewssettingComponent', () => {
  let component: NewssettingComponent;
  let fixture: ComponentFixture<NewssettingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ NewssettingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NewssettingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
