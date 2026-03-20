import {Component, input} from '@angular/core';

@Component({
    selector: 'app-gradient-card',
    imports: [],
    templateUrl: './gradient-card.html',
    standalone: true,
    styleUrl: './gradient-card.scss'
})
export class GradientCard {
    title = input<string>();
}
