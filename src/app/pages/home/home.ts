import {Component, inject} from '@angular/core';
import {ButtonDirective, ButtonLabel} from "primeng/button";
import {Ripple} from "primeng/ripple";
import {ActivatedRoute, NavigationEnd, Router, RouterLink, RouterOutlet} from "@angular/router";
import {AppFloatingConfigurator} from "@/layout/component/app.floatingconfigurator";

@Component({
  selector: 'app-home',
    imports: [
        ButtonDirective,
        Ripple,
        RouterLink,
        ButtonLabel,
        AppFloatingConfigurator,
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
