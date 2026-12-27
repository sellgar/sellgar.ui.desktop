import React from 'react';

import { Button, useTooltipContext } from '@sellgar/kit';
import { InformationLineIcon } from '@sellgar/kit/icons';

export const Trigger: React.FC = () => {
  const tooltip = useTooltipContext();

  return (
    <Button.Icon
      type="button"
      size="xs"
      style="ghost"
      leadIcon={<InformationLineIcon />}
      aria-label="Доступные цены"
      aria-describedby={tooltip.open ? tooltip.context.floatingId : undefined}
      onClick={() => tooltip.setOpen(true)}
    />
  );
};
