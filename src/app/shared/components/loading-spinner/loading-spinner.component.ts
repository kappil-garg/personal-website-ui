import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  imports: [],
  templateUrl: './loading-spinner.component.html',
  styleUrl: './loading-spinner.component.scss',
})
export class LoadingSpinnerComponent {
  readonly logoSrc = 'assets/images/personal-icon.png';

  @Input() message?: string;
  @Input() quote?: string;
  @Input() copyVisible = true;
  @Input() size: 'small' | 'medium' | 'large' = 'medium';
  @Input() overlay = false;
}
