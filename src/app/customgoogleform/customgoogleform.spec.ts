import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Customgoogleform } from './customgoogleform';

describe('Customgoogleform', () => {
  let component: Customgoogleform;
  let fixture: ComponentFixture<Customgoogleform>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Customgoogleform]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Customgoogleform);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
