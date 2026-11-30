#include "packing.hpp"

int boxesNeeded(int items, int capacity) {
    return items / capacity + (items % capacity != 0);
}
