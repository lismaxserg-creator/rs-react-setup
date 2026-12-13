import type { Units } from '../types/weather.types';

export function fahrenheitToCelsius(fahrenheit: number): number {
  return ((fahrenheit - 32) * 5) / 9;
}

export function celsiusToFahrenheit(celsius: number): number {
  return (celsius * 9) / 5 + 32;
}

export function formatTemperature(tempC: number, units: Units): string {
  const temperature = units === 'imperial' ? celsiusToFahrenheit(tempC) : tempC;
  const unitSymbol = units === 'imperial' ? '°F' : '°C';

  return `${temperature.toFixed(1)} ${unitSymbol}`;
}
