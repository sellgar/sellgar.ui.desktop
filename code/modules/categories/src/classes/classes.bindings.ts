import { BindingModuleInterface, type BindingRegistryInterface } from '@sellgar/app';

import { CategoryController } from './controller/category/category.controller';
import { CategoryControllerInterface } from './controller/category/category-controller.interface';

export class CategoriesBindings extends BindingModuleInterface {
  register(registry: BindingRegistryInterface): void {
    registry.bind(CategoryControllerInterface).to(CategoryController).inSingletonScope();
  }
}
