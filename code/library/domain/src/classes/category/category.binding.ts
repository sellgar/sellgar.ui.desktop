import { BindingModuleInterface, type BindingRegistryInterface } from '@sellgar/app';

import { CategoryService } from './application/category.service';
import { CategoryServiceInterface } from './application/category-service.interface';
import { CategoryGateway } from './data/gateway/category.gateway';
import { CategoryGatewayInterface } from './data/gateway/category-gateway.interface';

export class CategoryBinding extends BindingModuleInterface {
  register(registry: BindingRegistryInterface): void {
    registry.bind(CategoryGatewayInterface).to(CategoryGateway);
    registry.bind(CategoryServiceInterface).to(CategoryService);
  }
}
