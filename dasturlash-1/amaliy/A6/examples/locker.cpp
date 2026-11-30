#include <iostream>

int main() {
    int mode, minutes;
    std::cin >> mode >> minutes;
    switch (mode) {
    case 1:
        std::cout << "STATUS\n";
        break;
    case 2:
        if (minutes < 60) {
            std::cout << "SHORT\n";
        } else {
            std::cout << "LONG\n";
        }
        break;
    default:
        std::cout << "ERROR\n";
    }
    return 0;
}
