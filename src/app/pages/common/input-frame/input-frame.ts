import {Component, input} from '@angular/core';
import {FloatLabel} from "primeng/floatlabel";
import {ValidationErrors} from "@angular/forms";
import {Message} from "primeng/message";
import {NgTemplateOutlet} from "@angular/common";

@Component({
    selector: 'app-input-frame',
    imports: [
        FloatLabel,
        Message,
        NgTemplateOutlet
    ],
    templateUrl: './input-frame.html',
    standalone: true,
    styleUrl: './input-frame.scss'
})
export class InputFrame {
    for = input<string>();
    label = input<string>();
    invalid = input<boolean>();
    errors = input<ValidationErrors | null>();
    class = input<string>();
}
