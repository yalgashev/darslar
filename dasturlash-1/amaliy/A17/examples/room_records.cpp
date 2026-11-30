#include <iostream>
#include <string>
#include <vector>

struct Item {
    std::string code;
    int room;
    int units;
};

int main() {
    int n, target;
    std::cin >> n >> target;
    std::vector<Item> items(n);
    for (Item& item : items) {
        std::cin >> item.code >> item.room >> item.units;
    }

    int best = -1;
    for (int i = 0; i < n; ++i) {
        if (items[i].room != target) {
            continue;
        }
        if (best == -1 || items[i].units > items[best].units) {
            best = i;
        }
    }

    if (best == -1) {
        std::cout << "NONE\n";
    } else {
        std::cout << items[best].code << ' ' << items[best].units << '\n';
    }
}
