import {Pipe, PipeTransform} from '@angular/core';


@Pipe({
  name: 'typeLabel',
  standalone: true
})

export class TypeLabelPipe implements PipeTransform{

  private readonly  map: Record<string, string> ={
    ADD: 'Carico',
    SUB: 'Scarico',
    ADJUSTMENT: 'Rettifica',
    GENERIC: 'Generico',
    CLOTHES: 'Abbigliamento',
    FOOD: 'Alimento',
    ELECTRONICS: 'Elettronica',
    OK: 'Disponibile',
    LOW: 'In Esaurimento',
    CRITICAL: 'Quasi Esaurito',
    OUT_OF_STOCK: 'Esaurito'

  };

  transform(value:string | null | undefined, fallback = 'N/D'):string{
    if(!value) return fallback;
    return this.map[value] ?? value;
  }
}
