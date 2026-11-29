import { Feature, UseBindings } from '@sellgar/app';

import { CartCommandsBindings } from './classes/cart-commands.bindings';

@UseBindings(CartCommandsBindings)
@Feature()
export class CartCommandsFeature {}
