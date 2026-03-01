import {Component, input} from '@angular/core';

@Component({
    selector: 'app-icon-frame',
    imports: [],
    templateUrl: './icon-frame.html',
    standalone: true,
    styleUrl: './icon-frame.scss'
})
export class IconFrame {
    icon = input.required<string>();
    class = input<string>();
}
