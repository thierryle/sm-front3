import { Pipe, PipeTransform } from '@angular/core';
import {PriceDto} from "sm-swagger-client";
import SubscriptionTypeEnum = PriceDto.SubscriptionTypeEnum;

@Pipe({
    standalone: true,
    name: 'price'
})
export class PricePipe implements PipeTransform {
    transform(price: PriceDto): unknown {
        let label: string = '';
        switch (price.subscriptionType) {
            case SubscriptionTypeEnum.Number:
                if (price.number === 1) {
                    label += '1 cours collectif';
                } else {
                    label += 'Carte de ' + price.number + ' cours collectifs';
                }
                break;
            case SubscriptionTypeEnum.NumberOnline:
                if (price.number === 1) {
                    label += '1 cours Zoom';
                } else {
                    label += 'Carte de ' + price.number + ' cours Zoom';
                }
                break;
            case SubscriptionTypeEnum.NumberPrivate:
                if (price.number === 1) {
                    label += '1 cours individuel';
                } else {
                    label += 'Pack initiation - ' + price.number + ' cours individuels';
                }
                break;
            case SubscriptionTypeEnum.Trial:
                label += price.number + ' cours d\'essai collectif';
                break;
            case SubscriptionTypeEnum.TrialOnline:
                label += price.number + ' cours d\'essai Zoom';
                break;
            case SubscriptionTypeEnum.Annual:
                label += 'Abonnement annuel ' + price.duration + ' mn';
                break;
        }
        label += ' - ' + price.value + ' €';
        if (price.name) {
            label += ' (' + price.name + ')';
        }
        return label;
    }
}
