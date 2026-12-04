import {convertQuantity,unitsCompatible} from '../utils/helpers';

export function measureStorageLocations(locations,lots,products){
  const units=new Map(products.map(product=>[product.id,product.unit]));
  const rows=new Map(locations.map(location=>[location.id,{used:0,occupied:false,compatible:true,unit:location.unit,capacity:Number(location.capacity)}]));
  for(const lot of lots){
    const row=rows.get(lot.locationId);
    const quantity=Number(lot.quantityRemaining);
    if(!row||!Number.isFinite(quantity)||quantity<=0)continue;
    row.occupied=true;
    const unit=units.get(lot.productId);
    if(!unitsCompatible(unit,row.unit)){row.compatible=false;continue;}
    row.used+=convertQuantity(quantity,unit,row.unit);
  }
  return new Map([...rows].map(([id,row])=>{
    const valid=row.compatible&&Boolean(row.unit?.trim())&&Number.isFinite(row.capacity)&&row.capacity>0;
    const percent=valid?row.used/row.capacity*100:null;
    const state=!valid?'unknown':row.used>row.capacity?'over':row.used===row.capacity?'full':row.occupied?'active':'empty';
    return [id,{...row,percent,state}];
  }));
}
