/**
 * BlogFilters — search, category, tag and ordering, all URL-synchronised.
 *
 * The search box is debounced locally (400 ms) and only the debounced value is
 * written to the URL / query key, so typing does not fire a request per key.
 *
 * The category control is a `fieldset`/`legend` group of `aria-pressed` toggle
 * chips (the `OptionChips` visual language) rather than a `<select>`; "All" is
 * the absence of `?category=`.
 */

import { useSearchField } from "../../hooks";
import { POST_ORDERINGS } from "../../utils/constants";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Input, Select } from "../ui/Input";

const CATEGORY_CHIP_SELECTED =
  "inline-flex items-center gap-[6px] rounded-sm border border-accent bg-accent-soft px-1 py-[6px] text-xs font-medium no-underline text-accent-hover transition-colors duration-150 ease-standard";

const CATEGORY_CHIP_UNSELECTED =
  "inline-flex items-center gap-[6px] rounded-sm border border-line bg-surface px-1 py-[6px] text-xs font-medium no-underline text-ink-secondary transition-colors duration-150 ease-standard hover:border-accent hover:text-accent-hover active:bg-accent-soft";

export function BlogFilters({ filters, setFilter, resetFilters, categories = [], tags = [] }) {
  const [search, setSearch] = useSearchField(filters.search ?? "", setFilter, "search", 400);

  const tagOptions = tags.map((tag) => ({
    value: tag.slug,
    label: `${tag.name} (${tag.posts_count})`,
  }));

  const categoryValue = filters.category ?? "";
  const hasFilters = Boolean(filters.search || filters.category || filters.tag || filters.ordering);

  return (
    <div className="flex flex-wrap items-end justify-between gap-2 mb-3">
      <div className="flex flex-wrap items-end gap-1 [&>*]:min-w-[176px]">
        <Input
          label="Search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Title or content"
        />

        <fieldset className="m-0 grid min-w-0 gap-[6px] border-0 p-0">
          <legend className="inline-flex items-center gap-1 text-sm font-medium text-ink">
            Category
          </legend>
          <div className="m-0 flex list-none flex-wrap gap-[6px] p-0">
            <button
              type="button"
              className={categoryValue === "" ? CATEGORY_CHIP_SELECTED : CATEGORY_CHIP_UNSELECTED}
              aria-pressed={categoryValue === ""}
              onClick={() => setFilter("category", "")}
            >
              {categoryValue === "" && <Icon name="check" size={14} />}
              All
            </button>
            {categories.map((category) => {
              const isSelected = categoryValue === category.slug;
              return (
                <button
                  type="button"
                  key={category.slug}
                  className={isSelected ? CATEGORY_CHIP_SELECTED : CATEGORY_CHIP_UNSELECTED}
                  aria-pressed={isSelected}
                  onClick={() => setFilter("category", isSelected ? "" : category.slug)}
                >
                  {isSelected && <Icon name="check" size={14} />}
                  {category.name} ({category.posts_count})
                </button>
              );
            })}
          </div>
        </fieldset>

        <Select
          label="Tag"
          placeholder="All tags"
          value={filters.tag ?? ""}
          onChange={(event) => setFilter("tag", event.target.value)}
          options={tagOptions}
        />

        <Select
          label="Order by"
          value={filters.ordering ?? POST_ORDERINGS[0].value}
          onChange={(event) => setFilter("ordering", event.target.value)}
          options={POST_ORDERINGS}
        />
      </div>

      {hasFilters && (
        <Button variant="ghost" size="sm" icon="close" onClick={resetFilters}>
          Clear filters
        </Button>
      )}
    </div>
  );
}

export default BlogFilters;
