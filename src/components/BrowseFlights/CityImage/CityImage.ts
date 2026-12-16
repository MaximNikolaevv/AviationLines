export interface CountryImageProps {
  destinationCountry: string;
  countryCode?: string;
  city?: string;
}

export interface CityImageProps {
  destinationCountry: string; 
  countryCode: string;
  city: string;
}

export interface ImageData {
  image: string;
  country: string;
  photographer: string;
  photographerUrl: string;
  photoUrl: string;
}
