import { PartialType } from '@nestjs/swagger';
import { CreateItemMenuDto } from './create-item-menu.dto';

export class UpdateItemMenuDto extends PartialType(CreateItemMenuDto) {}