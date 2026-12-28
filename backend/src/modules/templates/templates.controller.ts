import { Controller, Get, NotFoundException, Param } from "@nestjs/common";
import { TEMPLATES_CATALOG } from "@/common/templates-catalog";

@Controller("templates")
export class TemplatesController {
  @Get()
  list() {
    return { templates: TEMPLATES_CATALOG };
  }

  @Get(":templateId")
  getOne(@Param("templateId") templateId: string) {
    const template = TEMPLATES_CATALOG.find((t) => t.id === templateId);
    if (!template) {
      throw new NotFoundException({ error: "Template not found" });
    }
    return { template };
  }
}
