#include <iostream>

int main() {
    int capacity, busy, group;
    std::cin >> capacity >> busy >> group;
    int available = capacity - busy;
    if (group <= available) {
        std::cout << "FIT " << available - group << '\n';
    } else {
        std::cout << "WAIT " << group - available << '\n';
    }
    return 0;
}
