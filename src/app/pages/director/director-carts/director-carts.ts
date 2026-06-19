import {Component, inject} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {CartPeriodDto} from "sm-swagger-client";
import {DatePipe} from "@angular/common";
import {Select} from "primeng/select";
import {FormsModule} from "@angular/forms";
import {Card} from "primeng/card";

@Component({
    selector: 'app-director-carts',
    imports: [
        DatePipe,
        Select,
        FormsModule,
        Card
    ],
    templateUrl: './director-carts.html',
    styleUrl: './director-carts.scss',
    standalone: true
})
export class DirectorCarts {
    route = inject(ActivatedRoute);

    // Resolvers
    objects: Array<CartPeriodDto> = this.route.snapshot.data['objects'];

    cartPeriods?: Array<CartPeriodDto>;
    years?: number[];
    selectedYear?: number;

    constructor() {
        this.years = [...new Set(this.objects.map(cartPeriod => cartPeriod.year!))];
        if (this.years && this.years.length > 0) {
            this.selectedYear = this.years[0];
            this.onYearChange(this.selectedYear);
        }
    }

    onYearChange(year: number) {
        this.cartPeriods = this.objects.filter(cartPeriod => cartPeriod.year === year);
    }
}
