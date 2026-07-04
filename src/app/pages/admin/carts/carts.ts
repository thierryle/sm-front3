import {Component, inject} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {SchoolWithCartsDto, YearsDto, StripeControllerService, CartInfoDto} from "sm-swagger-client";
import {Card} from "primeng/card";
import {DatePipe} from "@angular/common";
import {Select} from "primeng/select";
import {FormsModule} from "@angular/forms";

@Component({
    selector: 'app-carts',
    imports: [
        Card,
        DatePipe,
        Select,
        FormsModule
    ],
    templateUrl: './carts.html',
    styleUrl: './carts.scss',
    standalone: true
})
export class Carts {
    route = inject(ActivatedRoute);
    stripeControllerService = inject(StripeControllerService);

    typeEnum = CartInfoDto.TypeEnum;

    // Resolvers
    schoolsWithCarts: Array<SchoolWithCartsDto> = this.route.snapshot.data['carts'];
    cartYears: YearsDto = this.route.snapshot.data['cartYears'];
    years?: Array<number>;
    // cartYears: Array<number> = (this.route.snapshot.data['cartYears'] as YearsDto).years.reverse();

    selectedSchool?: SchoolWithCartsDto;
    selectedYear?: number;

    constructor() {
        if (this.schoolsWithCarts && this.schoolsWithCarts.length > 0) {
            this.selectedSchool = this.schoolsWithCarts[0];
        }
        if (this.cartYears.years && this.cartYears.years.length > 0) {
            this.years = this.cartYears.years.reverse();
            // this.selectedYear = this.cartYears.years![this.cartYears.years!.length - 1];
            this.selectedYear = this.years[0];
        }
    }

    reload() {
        this.stripeControllerService.findCartsByYear(this.selectedYear!).subscribe((result: Array<SchoolWithCartsDto>) => {
            this.schoolsWithCarts = result;
            if (this.schoolsWithCarts && this.schoolsWithCarts.length > 0) {
                this.selectedSchool = this.schoolsWithCarts[0];
            }
        });
    }
}
