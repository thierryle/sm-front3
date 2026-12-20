import {Component, inject} from '@angular/core';
import {ButtonDirective, ButtonLabel} from "primeng/button";
import {Ripple} from "primeng/ripple";
import {NavigationEnd, Router, RouterLink, RouterOutlet} from "@angular/router";

@Component({
  selector: 'app-home',
    imports: [
        ButtonDirective,
        Ripple,
        RouterLink,
        ButtonLabel,
        RouterOutlet
    ],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
    private router = inject(Router);
    url?: string;

    constructor() {
        this.router.events.subscribe(event => {
            if (event instanceof NavigationEnd) {
                this.url = event.urlAfterRedirects.split('/').pop();
            }
        });
    }
}
