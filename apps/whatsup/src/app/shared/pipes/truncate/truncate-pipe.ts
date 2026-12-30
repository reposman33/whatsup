import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'truncate',
})
export class TruncatePipe implements PipeTransform {
  transform(value: string, length: number): unknown {
    const chars = Array.from(value)
    return chars.length > length
    ? chars.slice(0,length).join('').trimEnd() + '...'
    : value
  }
}
