import { BindingModuleInterface, type BindingRegistryInterface } from '@sellgar/app';

import { CategoryNavigationController } from './controller/category-navigation/category-navigation.controller';
import { CategoryNavigationControllerInterface } from './controller/category-navigation/category-navigation-controller.interface';

export class CategoryNavigationBindings extends BindingModuleInterface {
  register(registry: BindingRegistryInterface): void {
    registry.bind(CategoryNavigationControllerInterface).to(CategoryNavigationController);
  }
}
