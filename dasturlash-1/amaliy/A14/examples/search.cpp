#include <iostream>
#include <vector>

int linearFirst(const std::vector<int>& values, int key) {
    for (int i = 0; i < static_cast<int>(values.size()); ++i) {
        if (values[i] == key) return i;
    }
    return -1;
}

int binaryFirst(const std::vector<int>& values, int key) {
    int first = 0;
    int past = static_cast<int>(values.size());
    while (first < past) {
        int mid = first + (past - first) / 2;
        if (values[mid] < key) first = mid + 1;
        else past = mid;
    }
    if (first < static_cast<int>(values.size()) && values[first] == key) {
        return first;
    }
    return -1;
}

int main() {
    int size = 0, key = 0;
    std::cin >> size >> key;
    std::vector<int> values(size);
    for (int& value : values) std::cin >> value;
    std::cout << linearFirst(values, key) << ' ' << binaryFirst(values, key) << '\n';
}
